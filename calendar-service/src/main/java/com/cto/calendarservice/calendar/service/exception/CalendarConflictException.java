package com.cto.calendarservice.calendar.service.exception;

public class CalendarConflictException extends RuntimeException {
	public CalendarConflictException(String message) {
		super(message);
	}

	public CalendarConflictException(String message, Throwable cause) {
		super(message, cause);
	}
}
