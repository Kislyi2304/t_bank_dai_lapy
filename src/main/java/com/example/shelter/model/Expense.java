package com.example.shelter.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import lombok.*;

import java.time.Instant;
import java.time.LocalDate;

@Entity
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class Expense {
    @Id
    private String id;
    @Column(columnDefinition = "text")
    private String title;
    private String category;
    private int amount;
    @Column(columnDefinition = "text")
    private String shelter;
    @Column(name = "expense_date")
    private LocalDate date;
    private String receiptCode;
    @Column(columnDefinition = "text")
    private String note;
    @JsonIgnore
    private Instant createdAt = Instant.now();
}
