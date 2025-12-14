package com.cto.calendarservice;

import com.cto.calendarservice.calendar.domain.AvailabilityStatus;
import com.cto.calendarservice.calendar.web.dto.BlockSlotRequest;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class CalendarControllerMockMvcTest {

    @Autowired
    MockMvc mockMvc;

    @Autowired
    ObjectMapper objectMapper;

    @Test
    void getMonthlyAvailability_emptyCalendar() throws Exception {
        mockMvc.perform(get("/calendar/{hotelId}", 1)
                .queryParam("roomId", "500")
                .queryParam("month", "2025-12"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.hotelId").value(1))
                .andExpect(jsonPath("$.month").value("2025-12"))
                .andExpect(jsonPath("$.rooms[0].roomId").value(500))
                .andExpect(jsonPath("$.rooms[0].heldDates").isArray())
                .andExpect(jsonPath("$.rooms[0].bookedDates").isArray());
    }

    @Test
    void blockThenFetch() throws Exception {
        BlockSlotRequest req = new BlockSlotRequest();
        req.setHotelId(1L);
        req.setRoomId(501L);
        req.setStartDate(LocalDate.of(2025, 12, 10));
        req.setEndDate(LocalDate.of(2025, 12, 12));
        req.setStatus(AvailabilityStatus.HELD);
        req.setReferenceId("hold-123");

        mockMvc.perform(post("/calendar/block")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.referenceId").value("hold-123"));

        mockMvc.perform(get("/calendar/{hotelId}", 1)
                .queryParam("roomId", "501")
                .queryParam("month", "2025-12"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.rooms[0].roomId").value(501))
                .andExpect(jsonPath("$.rooms[0].heldDates").isArray())
                .andExpect(jsonPath("$.rooms[0].heldDates[0]").value("2025-12-10"));
    }

    @Test
    void rejectConflictingBlock() throws Exception {
        BlockSlotRequest first = new BlockSlotRequest();
        first.setHotelId(1L);
        first.setRoomId(502L);
        first.setStartDate(LocalDate.of(2025, 12, 10));
        first.setEndDate(LocalDate.of(2025, 12, 12));
        first.setStatus(AvailabilityStatus.HELD);
        first.setReferenceId("hold-1");

        mockMvc.perform(post("/calendar/block")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(first)))
                .andExpect(status().isCreated());

        BlockSlotRequest second = new BlockSlotRequest();
        second.setHotelId(1L);
        second.setRoomId(502L);
        second.setStartDate(LocalDate.of(2025, 12, 11));
        second.setEndDate(LocalDate.of(2025, 12, 13));
        second.setStatus(AvailabilityStatus.HELD);
        second.setReferenceId("hold-2");

        mockMvc.perform(post("/calendar/block")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(second)))
                .andExpect(status().isConflict());
    }
}
