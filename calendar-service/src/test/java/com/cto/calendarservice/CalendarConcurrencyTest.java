package com.cto.calendarservice;

import com.cto.calendarservice.calendar.domain.AvailabilityStatus;
import com.cto.calendarservice.calendar.service.CalendarService;
import com.cto.calendarservice.calendar.service.exception.CalendarConflictException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest
class CalendarConcurrencyTest {

	@Autowired
	CalendarService calendarService;

	@Test
	void preventsConcurrentDoubleBooking() throws Exception {
		int threads = 10;
		ExecutorService executor = Executors.newFixedThreadPool(threads);

		LocalDate date = LocalDate.of(2025, 12, 20);
		CountDownLatch ready = new CountDownLatch(threads);
		CountDownLatch start = new CountDownLatch(1);

		List<Future<Boolean>> results = new ArrayList<>();
		for (int i = 0; i < threads; i++) {
			results.add(executor.submit(() -> {
				ready.countDown();
				start.await();

				try {
					calendarService.block(1L, 101L, date, date, AvailabilityStatus.HELD, UUID.randomUUID().toString());
					return true;
				} catch (CalendarConflictException e) {
					return false;
				}
			}));
		}

		ready.await();
		start.countDown();

		int successCount = 0;
		for (Future<Boolean> f : results) {
			if (f.get()) {
				successCount++;
			}
		}

		executor.shutdownNow();

		assertEquals(1, successCount);
	}
}
