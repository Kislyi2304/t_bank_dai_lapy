package com.example.shelter;

import com.example.shelter.model.*;
import com.example.shelter.repository.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.util.List;

@Component
@ConditionalOnProperty(name = "shelter.seed", havingValue = "true")
@RequiredArgsConstructor
public class DemoSeeder implements CommandLineRunner {
    private final ObjectMapper mapper;
    private final PetRepository pets;
    private final DonationRepository donations;
    private final ExpenseRepository expenses;
    private final AdoptionRepository adoptions;

    record Seed(List<Pet> pets, List<Donation> donations, List<Expense> expenses, List<Adoption> adoptions) {}

    @Override
    @Transactional
    public void run(String... args) throws IOException {
        if (pets.count() + donations.count() + expenses.count() + adoptions.count() != 0) return;

        try (var stream = new ClassPathResource("demo.json").getInputStream()) {
            Seed data = mapper.readValue(stream, Seed.class);
            var saved = pets.saveAll(data.pets());
            for (var donation : data.donations()) {
                if (donation.getPetId() != null) {
                    donation.setPetId(resolveId(saved, donation.getPetId()));
                }
            }
            for (var adoption : data.adoptions()) {
                adoption.setPetId(resolveId(saved, adoption.getPetId()));
            }
            donations.saveAll(data.donations());
            expenses.saveAll(data.expenses());
            adoptions.saveAll(data.adoptions());
        }
    }

    // Pet references in demo.json are one-based positions, not database sequence values.
    private String resolveId(List<Pet> saved, String position) {
        return saved.get(Integer.parseInt(position) - 1).getId().toString();
    }
}
