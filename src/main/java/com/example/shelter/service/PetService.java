package com.example.shelter.service;

import com.example.shelter.model.Pet;
import com.example.shelter.repository.PetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.NoSuchElementException;

@Service
@RequiredArgsConstructor
public class PetService {
    private final PetRepository pets;

    public Pet create(Pet pet) {
        checkAge(pet);
        pet.setCreatedAt(Instant.now().truncatedTo(ChronoUnit.MICROS));
        pet.setCollectedAmount(0);
        pet.setInterestCount(0);
        return pets.save(pet);
    }

    private void checkAge(Pet pet) {
        if (pet.getAgeMonths() != null && pet.getAgeMonths() / 12 != pet.getAge()) {
            throw new IllegalArgumentException("Возраст в годах и месяцах не совпадает");
        }
    }

    public Pet get(Long id) {
        return pets.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Pet " + id + " not found"));
    }

    public List<Pet> list(String city, Integer minAge, Integer maxAge) {
        int min = minAge == null ? 0 : minAge;
        int max = maxAge == null ? Integer.MAX_VALUE : maxAge;
        if (min < 0 || max < min) {
            throw new IllegalArgumentException("Expected 0 <= minAge <= maxAge");
        }
        if (city == null || city.isBlank()) {
            return pets.findByAgeBetween(min, max);
        }
        return pets.findByCityIgnoreCaseAndAgeBetween(city.trim(), min, max);
    }

    @Transactional
    public Pet update(Long id, Pet input) {
        checkAge(input);
        Pet current = get(id);
        input.setId(id);
        input.setCreatedAt(current.getCreatedAt());
        input.setCreatedBy(current.getCreatedBy());
        input.setStatus(current.getStatus());
        input.setCollectedAmount(current.getCollectedAmount());
        input.setInterestCount(current.getInterestCount());
        return pets.save(input);
    }

    @Transactional
    public Pet changeStatus(Long id, String status) {
        Pet pet = get(id);
        pet.setStatus(status);
        return pet;
    }

    @Transactional
    public Pet recordDonation(Long id, int amount) {
        Pet pet = get(id);
        pet.setCollectedAmount(pet.getCollectedAmount() + amount);
        return pet;
    }

    @Transactional
    public Pet recordInterest(Long id) {
        Pet pet = get(id);
        pet.setInterestCount(pet.getInterestCount() + 1);
        return pet;
    }

    @Transactional
    public void delete(Long id) {
        pets.delete(get(id));
    }
}
