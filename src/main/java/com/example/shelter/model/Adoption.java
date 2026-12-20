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
public class Adoption {
    @Id
    private String id;
    @Setter
    private String petId;
    @Column(columnDefinition = "text")
    private String petName;
    @Column(columnDefinition = "text")
    private String applicantName;
    @Column(columnDefinition = "text")
    private String contact;
    @Column(name = "applicant_comment", columnDefinition = "text")
    private String comment;
    @Setter
    private String status;
    private Instant createdAt;
}
