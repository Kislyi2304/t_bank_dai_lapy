package com.example.shelter.controller;

import com.example.shelter.model.Pet;
import com.example.shelter.repository.PetRepository;
import com.example.shelter.service.PetService;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Profile;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.UUID;

// Shared hackathon demo only. No payments, external notifications or real applicant data.
@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class DemoController {
    private final PetService pets;
    private final List<Donation> donations = new ArrayList<>();
    private final List<Expense> expenses = new ArrayList<>();
    private final List<Adoption> adoptions = new ArrayList<>();

    record Donation(String id, int amount, String donorName, String comment, String category,
                    String petId, String petName, Instant createdAt) {}
    record Expense(String id, String title, String category, int amount, String shelter,
                   LocalDate date, String receiptCode, String note) {}
    record Adoption(String id, String petId, String petName, String applicantName, String contact,
                    String comment, String status, Instant createdAt) {}
    record Seed(List<Pet> pets, List<Donation> donations, List<Expense> expenses, List<Adoption> adoptions) {}

    @Bean
    @Profile("!postgres")
    CommandLineRunner seedDemo(ObjectMapper mapper, PetRepository repository) {
        return args -> {
            try (var stream = new ClassPathResource("demo.json").getInputStream()) {
                Seed data = mapper.readValue(stream, Seed.class);
                repository.saveAll(data.pets());
                donations.addAll(data.donations());
                expenses.addAll(data.expenses());
                adoptions.addAll(data.adoptions());
            }
        };
    }

    @GetMapping("/donations")
    public synchronized List<Donation> donations() {
        return List.copyOf(donations);
    }

    record DonationInput(@Min(1) @Max(50000) int amount, String donorName, String comment,
                         @NotNull @Pattern(regexp = "food|vet|shelter|pet") String category, Long petId) {}
    record DonationResult(Donation donation, Pet updatedPet) {}

    @PostMapping("/donations")
    @ResponseStatus(HttpStatus.CREATED)
    public synchronized DonationResult donate(@Valid @RequestBody DonationInput input) {
        if ("pet".equals(input.category()) != (input.petId() != null)) {
            throw new IllegalArgumentException("Для адресной помощи выберите питомца");
        }
        Pet pet = input.petId() == null ? null : pets.recordDonation(input.petId(), input.amount());
        String name = input.donorName() == null ? "" : input.donorName().trim();
        var donation = new Donation(UUID.randomUUID().toString(), input.amount(),
                name.isEmpty() ? "Анонимный помощник" : name, input.comment(), input.category(),
                pet == null ? null : pet.getId().toString(), pet == null ? null : pet.getName(), Instant.now());
        donations.addFirst(donation);
        return new DonationResult(donation, pet);
    }

    @GetMapping("/expenses")
    public synchronized List<Expense> expenses() {
        return List.copyOf(expenses);
    }

    record ExpenseInput(@NotBlank String title, @NotNull @Pattern(regexp = "food|vet|shelter") String category,
                        @Positive int amount, @NotBlank String shelter, String note) {}

    @PostMapping("/expenses")
    @ResponseStatus(HttpStatus.CREATED)
    public synchronized Expense expense(@Valid @RequestBody ExpenseInput input) {
        var expense = new Expense(UUID.randomUUID().toString(), input.title().trim(), input.category(),
                input.amount(), input.shelter(), LocalDate.now(), "Демо-чек №" + (expenses.size() + 1), input.note());
        expenses.addFirst(expense);
        return expense;
    }

    @GetMapping("/adoptions")
    public synchronized List<Adoption> adoptions() {
        return List.copyOf(adoptions);
    }

    record AdoptionInput(@NotBlank String applicantName, @NotBlank String contact, String comment,
                         @Pattern(regexp = InterestController.PROFILE) String profileId) {}
    record AdoptionResult(Adoption request, Pet updatedPet) {}

    @PostMapping("/pets/{id}/adopt")
    @ResponseStatus(HttpStatus.CREATED)
    public synchronized AdoptionResult adopt(@PathVariable Long id, @Valid @RequestBody AdoptionInput input) {
        Pet pet = pets.recordInterest(id, input.profileId());
        var request = new Adoption(UUID.randomUUID().toString(), id.toString(), pet.getName(),
                input.applicantName().trim(), input.contact().trim(), input.comment(), "new", Instant.now());
        adoptions.addFirst(request);
        return new AdoptionResult(request, pet);
    }

    record AdoptionStatus(@NotNull @Pattern(regexp = "new|contacted|approved") String status) {}

    @PatchMapping("/adoptions/{id}")
    public synchronized Adoption update(@PathVariable String id, @Valid @RequestBody AdoptionStatus input) {
        var current = adoptions.stream().filter(a -> a.id().equals(id)).findFirst()
                .orElseThrow(() -> new NoSuchElementException("Заявка не найдена"));
        if ("approved".equals(input.status())) {
            pets.patch(Long.valueOf(current.petId()), "reserved", true);
        }
        var updated = new Adoption(id, current.petId(), current.petName(), current.applicantName(),
                current.contact(), current.comment(), input.status(), current.createdAt());
        adoptions.set(adoptions.indexOf(current), updated);
        return updated;
    }
}
