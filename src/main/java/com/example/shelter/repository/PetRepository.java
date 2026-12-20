package com.example.shelter.repository;

import com.example.shelter.model.Pet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface PetRepository extends JpaRepository<Pet, Long> {
    @Query("select p.id from Pet p join p.interestedProfiles profile where profile = :profileId order by p.id")
    List<Long> findInterestedPetIds(String profileId);

    List<Pet> findByAgeBetween(int minAge, int maxAge);

    List<Pet> findByCityIgnoreCaseAndAgeBetween(String city, int minAge, int maxAge);
}
