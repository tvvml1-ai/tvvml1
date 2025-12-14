package com.cto.calendarservice.calendar.service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

public record MonthlyAvailability(
		long hotelId,
		YearMonth month,
		List<RoomMonthlyAvailability> rooms
) {
	public record RoomMonthlyAvailability(
			long roomId,
			List<LocalDate> heldDates,
			List<LocalDate> bookedDates
	) {
	}
}
