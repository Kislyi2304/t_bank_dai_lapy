package com.example.shelter.service;

import com.example.shelter.model.Pet;
import com.example.shelter.repository.PetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.NoSuchElementException;

@Service
@RequiredArgsConstructor
public class PetService {
    private final PetRepository pets;

    public Pet create(Pet pet) {
        return pets.save(pet);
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
        Pet pet = get(id);
        pet.setName(input.getName());
        pet.setCity(input.getCity());
        pet.setAge(input.getAge());
        pet.setDescription(input.getDescription());
        return pet;
    }

    @Transactional
    public void delete(Long id) {
        pets.delete(get(id));
    }
}
