package com.cto.calendarservice.calendar.web.dto;

public record ReleaseSlotResponse(
		long hotelId,
		long roomId,
		String referenceId,
		int releasedDates
) {
}
