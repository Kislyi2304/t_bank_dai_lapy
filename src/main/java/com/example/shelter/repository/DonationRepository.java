package com.example.shelter.repository;

import com.example.shelter.model.Donation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DonationRepository extends JpaRepository<Donation, String> {
    List<Donation> findAllByOrderByCreatedAtDesc();
}
