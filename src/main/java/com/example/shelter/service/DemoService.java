package com.example.shelter.service;

import com.example.shelter.model.*;
import com.example.shelter.repository.*;
import jakarta.validation.constraints.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DemoService {
    private final PetService pets;
    private final DonationRepository donations;
    private final ExpenseRepository expenses;
    private final AdoptionRepository adoptions;

    public record DonationInput(@Min(1) @Max(50000) int amount, String donorName, String comment,
                                @NotNull @Pattern(regexp = "food|vet|shelter|pet") String category, Long petId) {}
    public record DonationResult(Donation donation, Pet updatedPet) {}

    public List<Donation> donations() {
        return donations.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public DonationResult donate(DonationInput input) {
        if ("pet".equals(input.category()) != (input.petId() != null)) {
            throw new IllegalArgumentException("Для адресной помощи выберите питомца");
        }
        Pet pet = input.petId() == null ? null : pets.recordDonation(input.petId(), input.amount());
        String name = input.donorName() == null ? "" : input.donorName().trim();
        var donation = new Donation(UUID.randomUUID().toString(), input.amount(),
                name.isEmpty() ? "Анонимный помощник" : name, input.comment(), input.category(),
                pet == null ? null : pet.getId().toString(), pet == null ? null : pet.getName(), now());
        return new DonationResult(donations.save(donation), pet);
    }

    public record ExpenseInput(@NotBlank String title, @NotNull @Pattern(regexp = "food|vet|shelter") String category,
                               @Positive int amount, @NotBlank String shelter, String note) {}

    public List<Expense> expenses() {
        return expenses.findAllByOrderByDateDescCreatedAtDesc();
    }

    @Transactional
    public Expense expense(ExpenseInput input) {
        return expenses.save(new Expense(UUID.randomUUID().toString(), input.title().trim(), input.category(),
                input.amount(), input.shelter(), LocalDate.now(), "Демо-чек №" + (expenses.count() + 1),
                input.note(), now()));
    }

    public record AdoptionResult(Adoption request, Pet updatedPet) {}

    public List<Adoption> adoptions() {
        return adoptions.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public AdoptionResult adopt(Long id, String applicantName, String contact, String comment, String profileId) {
        Pet pet = pets.recordInterest(id, profileId);
        var request = new Adoption(UUID.randomUUID().toString(), id.toString(), pet.getName(),
                applicantName.trim(), contact.trim(), comment, "new", now());
        return new AdoptionResult(adoptions.save(request), pet);
    }

    @Transactional
    public Adoption update(String id, String status) {
        var current = adoptions.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Заявка не найдена"));
        if ("approved".equals(status)) {
            pets.patch(Long.valueOf(current.getPetId()), "reserved", true);
        }
        current.setStatus(status);
        return current;
    }

    private Instant now() {
        return Instant.now().truncatedTo(ChronoUnit.MICROS);
    }
}
