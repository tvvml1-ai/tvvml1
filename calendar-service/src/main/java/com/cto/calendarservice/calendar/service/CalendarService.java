package com.cto.calendarservice.calendar.service;

import com.cto.calendarservice.calendar.domain.AvailabilityStatus;
import com.cto.calendarservice.calendar.domain.BookingSlot;
import com.cto.calendarservice.calendar.domain.BookingSlotStatus;
import com.cto.calendarservice.calendar.persistence.BookingSlotEntity;
import com.cto.calendarservice.calendar.persistence.BookingSlotRepository;
import com.cto.calendarservice.calendar.persistence.RoomAvailabilityEntity;
import com.cto.calendarservice.calendar.persistence.RoomAvailabilityRepository;
import com.cto.calendarservice.calendar.service.exception.CalendarConflictException;
import com.cto.calendarservice.calendar.service.exception.InvalidDateRangeException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
public class CalendarService {
	private static final Logger log = LoggerFactory.getLogger(CalendarService.class);

	private final RoomAvailabilityRepository roomAvailabilityRepository;
	private final BookingSlotRepository bookingSlotRepository;

	public CalendarService(RoomAvailabilityRepository roomAvailabilityRepository, BookingSlotRepository bookingSlotRepository) {
		this.roomAvailabilityRepository = roomAvailabilityRepository;
		this.bookingSlotRepository = bookingSlotRepository;
	}

	@Transactional(readOnly = true)
	public MonthlyAvailability getMonthlyAvailability(long hotelId, Optional<Long> roomId, YearMonth month) {
		LocalDate start = month.atDay(1);
		LocalDate end = month.atEndOfMonth();

		List<RoomAvailabilityEntity> rows = roomId
				.map(id -> roomAvailabilityRepository.findByHotelIdAndRoomIdAndDateBetween(hotelId, id, start, end))
				.orElseGet(() -> roomAvailabilityRepository.findByHotelIdAndDateBetween(hotelId, start, end));

		Map<Long, MonthlyAvailability.RoomMonthlyAvailability> byRoom = new HashMap<>();
		for (RoomAvailabilityEntity row : rows) {
			MonthlyAvailability.RoomMonthlyAvailability room = byRoom.computeIfAbsent(row.getRoomId(),
					id -> new MonthlyAvailability.RoomMonthlyAvailability(id, new ArrayList<>(), new ArrayList<>()));

			if (row.getStatus() == AvailabilityStatus.HELD) {
				room.heldDates().add(row.getDate());
			} else if (row.getStatus() == AvailabilityStatus.BOOKED) {
				room.bookedDates().add(row.getDate());
			}
		}

		if (roomId.isPresent() && byRoom.isEmpty()) {
			long id = roomId.get();
			byRoom.put(id, new MonthlyAvailability.RoomMonthlyAvailability(id, new ArrayList<>(), new ArrayList<>()));
		}

		return new MonthlyAvailability(hotelId, month, new ArrayList<>(byRoom.values()));
	}

	@Transactional
	public BookingSlot block(long hotelId, long roomId, LocalDate startDate, LocalDate endDate,
			AvailabilityStatus requestedStatus, String requestedReferenceId) {
		validateRange(startDate, endDate);

		AvailabilityStatus status = requestedStatus == null ? AvailabilityStatus.HELD : requestedStatus;
		if (status == AvailabilityStatus.AVAILABLE) {
			throw new IllegalArgumentException("status cannot be AVAILABLE for block requests");
		}

		String referenceId = requestedReferenceId == null || requestedReferenceId.isBlank()
				? UUID.randomUUID().toString()
				: requestedReferenceId;

		List<RoomAvailabilityEntity> existing = roomAvailabilityRepository.findByHotelIdAndRoomIdAndDateBetween(hotelId,
				roomId, startDate, endDate);

		Map<LocalDate, RoomAvailabilityEntity> existingByDate = new HashMap<>();
		for (RoomAvailabilityEntity row : existing) {
			existingByDate.put(row.getDate(), row);
		}

		List<RoomAvailabilityEntity> toInsert = new ArrayList<>();

		LocalDate cursor = startDate;
		while (!cursor.isAfter(endDate)) {
			RoomAvailabilityEntity current = existingByDate.get(cursor);
			if (current == null) {
				toInsert.add(new RoomAvailabilityEntity(hotelId, roomId, cursor, status, referenceId));
				cursor = cursor.plusDays(1);
				continue;
			}

			String existingRef = current.getReferenceId();
			if (existingRef == null || !existingRef.equals(referenceId)) {
				throw new CalendarConflictException("Date " + cursor + " is already blocked");
			}

			if (current.getStatus() == status) {
				cursor = cursor.plusDays(1);
				continue;
			}

			if (status == AvailabilityStatus.BOOKED && current.getStatus() == AvailabilityStatus.HELD) {
				current.setStatus(AvailabilityStatus.BOOKED);
				cursor = cursor.plusDays(1);
				continue;
			}

			if (status == AvailabilityStatus.HELD && current.getStatus() == AvailabilityStatus.BOOKED) {
				cursor = cursor.plusDays(1);
				continue;
			}

			throw new CalendarConflictException("Date " + cursor + " is already blocked");
		}

		try {
			if (!toInsert.isEmpty()) {
				roomAvailabilityRepository.saveAll(toInsert);
			}
			roomAvailabilityRepository.flush();
		} catch (DataIntegrityViolationException | ObjectOptimisticLockingFailureException e) {
			throw new CalendarConflictException("Conflicting update while blocking dates", e);
		}

		BookingSlotStatus slotStatus = status == AvailabilityStatus.BOOKED ? BookingSlotStatus.BOOKED : BookingSlotStatus.HELD;
		upsertBookingSlot(referenceId, hotelId, roomId, startDate, endDate, slotStatus);

		return new BookingSlot(referenceId, hotelId, roomId, startDate, endDate, slotStatus);
	}

	@Transactional
	public int release(long hotelId, long roomId, LocalDate startDate, LocalDate endDate, String referenceId) {
		validateRange(startDate, endDate);
		if (referenceId == null || referenceId.isBlank()) {
			throw new IllegalArgumentException("referenceId is required for release");
		}

		List<RoomAvailabilityEntity> existing = roomAvailabilityRepository.findByHotelIdAndRoomIdAndDateBetween(hotelId,
				roomId, startDate, endDate);

		List<RoomAvailabilityEntity> toDelete = new ArrayList<>();
		for (RoomAvailabilityEntity row : existing) {
			if (referenceId.equals(row.getReferenceId())) {
				toDelete.add(row);
			}
		}

		try {
			roomAvailabilityRepository.deleteAll(toDelete);
			roomAvailabilityRepository.flush();
		} catch (ObjectOptimisticLockingFailureException e) {
			throw new CalendarConflictException("Conflicting update while releasing dates", e);
		}

		bookingSlotRepository.findBySlotId(referenceId).ifPresent(slot -> {
			slot.setStatus(BookingSlotStatus.CANCELLED);
			bookingSlotRepository.save(slot);
		});

		log.info("Released {} dates for hotelId={}, roomId={}, referenceId={}", toDelete.size(), hotelId, roomId,
				referenceId);
		return toDelete.size();
	}

	private void upsertBookingSlot(String referenceId, long hotelId, long roomId, LocalDate startDate, LocalDate endDate,
			BookingSlotStatus status) {
		try {
			BookingSlotEntity slot = bookingSlotRepository.findBySlotId(referenceId)
					.orElseGet(() -> new BookingSlotEntity(referenceId, hotelId, roomId, startDate, endDate, status));
			slot.setStatus(status);
			bookingSlotRepository.save(slot);
		} catch (DataIntegrityViolationException e) {
			log.warn("Failed to upsert booking_slot record for referenceId={}", referenceId, e);
		}
	}

	private void validateRange(LocalDate startDate, LocalDate endDate) {
		if (startDate == null || endDate == null) {
			throw new InvalidDateRangeException("startDate and endDate are required");
		}
		if (endDate.isBefore(startDate)) {
			throw new InvalidDateRangeException("endDate must be on or after startDate");
		}
	}
}
