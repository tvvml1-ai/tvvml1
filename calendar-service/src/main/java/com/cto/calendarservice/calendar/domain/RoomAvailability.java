package com.cto.calendarservice.calendar.domain;

import java.time.LocalDate;

public record RoomAvailability(
		long hotelId,
		long roomId,
		LocalDate date,
		AvailabilityStatus status,
		String referenceId
) {
}
