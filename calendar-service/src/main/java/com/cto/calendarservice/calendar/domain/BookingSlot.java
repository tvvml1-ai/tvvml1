package com.cto.calendarservice.calendar.domain;

import java.time.LocalDate;

public record BookingSlot(
		String referenceId,
		long hotelId,
		long roomId,
		LocalDate startDate,
		LocalDate endDate,
		BookingSlotStatus status
) {
}
