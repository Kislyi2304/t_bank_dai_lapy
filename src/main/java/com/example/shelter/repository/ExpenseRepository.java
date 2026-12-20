package com.example.shelter.repository;

import com.example.shelter.model.Expense;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ExpenseRepository extends JpaRepository<Expense, String> {
    List<Expense> findAllByOrderByDateDescCreatedAtDesc();
}
