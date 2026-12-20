package com.example.shelter.repository;

import com.example.shelter.model.Adoption;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AdoptionRepository extends JpaRepository<Adoption, String> {
    List<Adoption> findAllByOrderByCreatedAtDesc();
}
