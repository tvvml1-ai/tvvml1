package com.cto.calendarservice.calendar.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface BookingSlotRepository extends JpaRepository<BookingSlotEntity, Long> {
	Optional<BookingSlotEntity> findBySlotId(String slotId);
}
