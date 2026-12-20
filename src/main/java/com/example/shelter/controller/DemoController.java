package com.example.shelter.controller;

import com.example.shelter.model.Adoption;
import com.example.shelter.model.Donation;
import com.example.shelter.model.Expense;
import com.example.shelter.service.DemoService;
import com.example.shelter.service.DemoService.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class DemoController {
    private final DemoService demo;

    @GetMapping("/donations")
    public List<Donation> donations() {
        return demo.donations();
    }

    @PostMapping("/donations")
    @ResponseStatus(HttpStatus.CREATED)
    public synchronized DonationResult donate(@Valid @RequestBody DonationInput input) {
        return demo.donate(input);
    }

    @GetMapping("/expenses")
    public List<Expense> expenses() {
        return demo.expenses();
    }

    @PostMapping("/expenses")
    @ResponseStatus(HttpStatus.CREATED)
    public synchronized Expense expense(@Valid @RequestBody ExpenseInput input) {
        return demo.expense(input);
    }

    @GetMapping("/adoptions")
    public List<Adoption> adoptions() {
        return demo.adoptions();
    }

    record AdoptionInput(@NotBlank String applicantName, @NotBlank String contact, String comment,
                         @Pattern(regexp = InterestController.PROFILE) String profileId) {}

    @PostMapping("/pets/{id}/adopt")
    @ResponseStatus(HttpStatus.CREATED)
    public synchronized AdoptionResult adopt(@PathVariable Long id, @Valid @RequestBody AdoptionInput input) {
        return demo.adopt(id, input.applicantName(), input.contact(), input.comment(), input.profileId());
    }

    record AdoptionStatus(@NotNull @Pattern(regexp = "new|contacted|approved") String status) {}

    @PatchMapping("/adoptions/{id}")
    public synchronized Adoption update(@PathVariable String id, @Valid @RequestBody AdoptionStatus input) {
        return demo.update(id, input.status());
    }
}
