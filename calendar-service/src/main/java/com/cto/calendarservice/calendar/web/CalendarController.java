package com.cto.calendarservice.calendar.web;

import com.cto.calendarservice.calendar.domain.BookingSlot;
import com.cto.calendarservice.calendar.service.CalendarService;
import com.cto.calendarservice.calendar.service.MonthlyAvailability;
import com.cto.calendarservice.calendar.web.dto.BlockSlotRequest;
import com.cto.calendarservice.calendar.web.dto.BlockSlotResponse;
import com.cto.calendarservice.calendar.web.dto.MonthlyAvailabilityResponse;
import com.cto.calendarservice.calendar.web.dto.ReleaseSlotRequest;
import com.cto.calendarservice.calendar.web.dto.ReleaseSlotResponse;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.YearMonth;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/calendar")
public class CalendarController {
    private static final Logger log = LoggerFactory.getLogger(CalendarController.class);

    private final CalendarService calendarService;

    public CalendarController(CalendarService calendarService) {
        this.calendarService = calendarService;
    }

    @GetMapping("/{hotelId}")
    public MonthlyAvailabilityResponse getMonthlyAvailability(@PathVariable long hotelId,
            @RequestParam(required = false) Long roomId,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM") YearMonth month) {
        YearMonth resolvedMonth = month == null ? YearMonth.now(ZoneOffset.UTC) : month;
        MonthlyAvailability availability = calendarService.getMonthlyAvailability(hotelId, Optional.ofNullable(roomId),
                resolvedMonth);

        List<MonthlyAvailabilityResponse.RoomAvailabilityResponse> rooms = availability.rooms().stream().map(room -> {
            List<String> heldDates = room.heldDates().stream().sorted().map(Object::toString).toList();
            List<String> bookedDates = room.bookedDates().stream().sorted().map(Object::toString).toList();
            return new MonthlyAvailabilityResponse.RoomAvailabilityResponse(room.roomId(), heldDates, bookedDates);
        }).toList();

        return new MonthlyAvailabilityResponse(availability.hotelId(), availability.month().toString(), rooms);
    }

    @PostMapping("/block")
    public ResponseEntity<BlockSlotResponse> block(@Valid @RequestBody BlockSlotRequest request) {
        BookingSlot slot = calendarService.block(request.getHotelId(), request.getRoomId(), request.getStartDate(),
                request.getEndDate(), request.getStatus(), request.getReferenceId());

        log.info("Blocked slot: referenceId={}, hotelId={}, roomId={}, startDate={}, endDate={}, status={}",
                slot.referenceId(), slot.hotelId(), slot.roomId(), slot.startDate(), slot.endDate(), slot.status());

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new BlockSlotResponse(slot.referenceId(), slot.hotelId(), slot.roomId(), slot.startDate(),
                        slot.endDate(), slot.status()));
    }

    @PostMapping("/release")
    public ReleaseSlotResponse release(@Valid @RequestBody ReleaseSlotRequest request) {
        int released = calendarService.release(request.getHotelId(), request.getRoomId(), request.getStartDate(),
                request.getEndDate(), request.getReferenceId());

        return new ReleaseSlotResponse(request.getHotelId(), request.getRoomId(), request.getReferenceId(), released);
    }
}
