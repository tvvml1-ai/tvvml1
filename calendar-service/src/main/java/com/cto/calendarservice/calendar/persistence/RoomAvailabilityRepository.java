package com.cto.calendarservice.calendar.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface RoomAvailabilityRepository extends JpaRepository<RoomAvailabilityEntity, Long> {
	List<RoomAvailabilityEntity> findByHotelIdAndDateBetween(long hotelId, LocalDate startDate, LocalDate endDate);

	List<RoomAvailabilityEntity> findByHotelIdAndRoomIdAndDateBetween(long hotelId, long roomId, LocalDate startDate,
			LocalDate endDate);

	Optional<RoomAvailabilityEntity> findByHotelIdAndRoomIdAndDate(long hotelId, long roomId, LocalDate date);
}
