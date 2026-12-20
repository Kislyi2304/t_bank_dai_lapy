package com.example.shelter.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.ColumnDefault;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Entity
@Getter
@Setter
public class Pet {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    private Long id;

    @NotBlank
    @Column(nullable = false, columnDefinition = "text")
    private String name;

    @NotBlank
    @Column(nullable = false, columnDefinition = "text")
    private String city;

    @NotNull
    @PositiveOrZero
    @Column(nullable = false)
    private Integer age;

    @NotBlank
    @Size(max = 2000)
    @Column(nullable = false, length = 2000)
    private String description;

    @PositiveOrZero
    private Integer ageMonths;

    @NotNull @Pattern(regexp = "dog|cat|other")
    private String species = "other";

    @NotNull @Pattern(regexp = "male|female|unknown")
    private String gender = "unknown";

    @Size(max = 255)
    private String breed = "";
    @Size(max = 255)
    private String shelter = "";
    @Size(max = 255)
    private String shelterPhone = "";
    private boolean vaccinated;
    private boolean sterilized;

    @NotNull @Size(max = 30)
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "traits")
    private List<@NotBlank @Size(max = 100) String> character = List.of();

    @NotNull @Size(max = 8)
    @JdbcTypeCode(SqlTypes.JSON)
    private List<@NotBlank @Size(max = 2000000) String> photos = List.of();

    @NotNull @Pattern(regexp = "looking|reserved|adopted")
    private String status = "looking";

    @Positive
    private int goalAmount = 400;
    private long collectedAmount;
    private int interestCount;

    @Column(nullable = false)
    @ColumnDefault("false")
    private Boolean hasInterest;

    @JsonIgnore
    @ElementCollection
    @CollectionTable(name = "pet_interests", joinColumns = @JoinColumn(name = "pet_id"))
    @Column(name = "profile_id", nullable = false, length = 320)
    private Set<String> interestedProfiles = new HashSet<>();

    private Instant createdAt;
    @Size(max = 255)
    private String createdBy;
}
