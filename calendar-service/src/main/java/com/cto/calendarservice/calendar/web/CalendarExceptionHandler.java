package com.cto.calendarservice.calendar.web;

import com.cto.calendarservice.calendar.service.exception.CalendarConflictException;
import com.cto.calendarservice.calendar.service.exception.InvalidDateRangeException;
import com.cto.calendarservice.calendar.web.dto.ApiErrorResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class CalendarExceptionHandler {
	private static final Logger log = LoggerFactory.getLogger(CalendarExceptionHandler.class);

	@ExceptionHandler(CalendarConflictException.class)
	public ResponseEntity<ApiErrorResponse> handleConflict(CalendarConflictException e) {
		return ResponseEntity.status(HttpStatus.CONFLICT).body(new ApiErrorResponse(e.getMessage()));
	}

	@ExceptionHandler({ InvalidDateRangeException.class, IllegalArgumentException.class, MethodArgumentNotValidException.class })
	public ResponseEntity<ApiErrorResponse> handleBadRequest(Exception e) {
		return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new ApiErrorResponse(e.getMessage()));
	}

	@ExceptionHandler(Exception.class)
	public ResponseEntity<ApiErrorResponse> handleUnexpected(Exception e) {
		log.error("Unexpected error", e);
		return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
				.body(new ApiErrorResponse("Internal server error"));
	}
}
