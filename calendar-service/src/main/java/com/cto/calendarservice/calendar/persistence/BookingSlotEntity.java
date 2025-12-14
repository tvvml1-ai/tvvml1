package com.cto.calendarservice.calendar.persistence;

import com.cto.calendarservice.calendar.domain.BookingSlotStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

import java.time.LocalDate;

@Entity
@Table(
		name = "booking_slot",
		uniqueConstraints = @UniqueConstraint(name = "uk_booking_slot", columnNames = { "slot_id" })
)
public class BookingSlotEntity {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "slot_id", nullable = false)
	private String slotId;

	@Column(name = "hotel_id", nullable = false)
	private long hotelId;

	@Column(name = "room_id", nullable = false)
	private long roomId;

	@Column(name = "start_date", nullable = false)
	private LocalDate startDate;

	@Column(name = "end_date", nullable = false)
	private LocalDate endDate;

	@Enumerated(EnumType.STRING)
	@Column(name = "status", nullable = false)
	private BookingSlotStatus status;

	protected BookingSlotEntity() {
	}

	public BookingSlotEntity(String slotId, long hotelId, long roomId, LocalDate startDate, LocalDate endDate,
			BookingSlotStatus status) {
		this.slotId = slotId;
		this.hotelId = hotelId;
		this.roomId = roomId;
		this.startDate = startDate;
		this.endDate = endDate;
		this.status = status;
	}

	public Long getId() {
		return id;
	}

	public String getSlotId() {
		return slotId;
	}

	public long getHotelId() {
		return hotelId;
	}

	public long getRoomId() {
		return roomId;
	}

	public LocalDate getStartDate() {
		return startDate;
	}

	public LocalDate getEndDate() {
		return endDate;
	}

	public BookingSlotStatus getStatus() {
		return status;
	}

	public void setStatus(BookingSlotStatus status) {
		this.status = status;
	}
}
