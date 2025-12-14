package com.cto.calendarservice.calendar.web.dto;

import java.util.List;

public record MonthlyAvailabilityResponse(
		long hotelId,
		String month,
		List<RoomAvailabilityResponse> rooms
) {
	public record RoomAvailabilityResponse(
			long roomId,
			List<String> heldDates,
			List<String> bookedDates
	) {
	}
}
