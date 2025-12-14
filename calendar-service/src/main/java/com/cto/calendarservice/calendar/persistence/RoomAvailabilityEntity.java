package com.cto.calendarservice.calendar.persistence;

import com.cto.calendarservice.calendar.domain.AvailabilityStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.persistence.Version;

import java.time.LocalDate;

@Entity
@Table(
        name = "room_availability",
        uniqueConstraints = @UniqueConstraint(name = "uk_room_availability", columnNames = { "hotel_id", "room_id", "availability_date" })
)
public class RoomAvailabilityEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "hotel_id", nullable = false)
    private long hotelId;

    @Column(name = "room_id", nullable = false)
    private long roomId;

    @Column(name = "availability_date", nullable = false)
    private LocalDate date;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private AvailabilityStatus status;

    @Column(name = "reference_id")
    private String referenceId;

    @Version
    @Column(name = "version", nullable = false)
    private long version;

    protected RoomAvailabilityEntity() {
    }

    public RoomAvailabilityEntity(long hotelId, long roomId, LocalDate date, AvailabilityStatus status, String referenceId) {
        this.hotelId = hotelId;
        this.roomId = roomId;
        this.date = date;
        this.status = status;
        this.referenceId = referenceId;
    }

    public Long getId() {
        return id;
    }

    public long getHotelId() {
        return hotelId;
    }

    public long getRoomId() {
        return roomId;
    }

    public LocalDate getDate() {
        return date;
    }

    public AvailabilityStatus getStatus() {
        return status;
    }

    public void setStatus(AvailabilityStatus status) {
        this.status = status;
    }

    public String getReferenceId() {
        return referenceId;
    }

    public void setReferenceId(String referenceId) {
        this.referenceId = referenceId;
    }

    public long getVersion() {
        return version;
    }
}
