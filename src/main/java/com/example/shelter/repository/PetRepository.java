package com.example.shelter.repository;

import com.example.shelter.model.Pet;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PetRepository extends JpaRepository<Pet, Long> {
    List<Pet> findByAgeBetween(int minAge, int maxAge);

    List<Pet> findByCityIgnoreCaseAndAgeBetween(String city, int minAge, int maxAge);
}
