package com.example.shelter.controller;

import com.example.shelter.model.Pet;
import com.example.shelter.service.PetService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pets")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class PetController {
    private final PetService pets;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Pet create(@Valid @RequestBody Pet pet) {
        return pets.create(pet);
    }

    @GetMapping("/{id}")
    public Pet get(@PathVariable Long id) {
        return pets.get(id);
    }

    @GetMapping
    public List<Pet> list(@RequestParam(required = false) String city,
                          @RequestParam(required = false) Integer minAge,
                          @RequestParam(required = false) Integer maxAge) {
        return pets.list(city, minAge, maxAge);
    }

    @PutMapping("/{id}")
    public Pet update(@PathVariable Long id, @Valid @RequestBody Pet pet) {
        return pets.update(id, pet);
    }

    public record StatusChange(@NotNull @Pattern(regexp = "looking|reserved|adopted") String status) {}

    @PatchMapping("/{id}")
    public Pet updateStatus(@PathVariable Long id, @Valid @RequestBody StatusChange input) {
        return pets.changeStatus(id, input.status());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        pets.delete(id);
    }
}
