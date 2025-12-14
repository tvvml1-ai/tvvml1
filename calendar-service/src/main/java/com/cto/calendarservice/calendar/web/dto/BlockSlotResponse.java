package com.cto.calendarservice.calendar.web.dto;

import com.cto.calendarservice.calendar.domain.BookingSlotStatus;

import java.time.LocalDate;

public record BlockSlotResponse(
		String referenceId,
		long hotelId,
		long roomId,
		LocalDate startDate,
		LocalDate endDate,
		BookingSlotStatus status
) {
}
