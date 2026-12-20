package com.example.shelter.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import lombok.*;

import java.time.Instant;

@Entity
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class Donation {
    @Id
    private String id;
    private int amount;
    @Column(columnDefinition = "text")
    private String donorName;
    @Column(name = "donor_comment", columnDefinition = "text")
    private String comment;
    private String category;
    @Setter
    private String petId;
    @Column(columnDefinition = "text")
    private String petName;
    private Instant createdAt;
}
