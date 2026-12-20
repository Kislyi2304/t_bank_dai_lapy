package com.example.shelter.controller;

import com.example.shelter.service.PetService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/interests")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class InterestController {
    // A demo profile identifies a list, without authenticating the caller.
    static final String PROFILE = "vol-[!-~]{1,316}|guest-[0-9a-f]{32}";
    private final PetService pets;

    @GetMapping
    public List<Long> list(@RequestHeader("X-Demo-Profile") @Pattern(regexp = PROFILE) String profile) {
        return pets.interestedPetIds(profile);
    }

    @PutMapping("/{petId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void add(@RequestHeader("X-Demo-Profile") @Pattern(regexp = PROFILE) String profile,
                    @PathVariable Long petId) {
        pets.setInterest(profile, petId, true);
    }

    @DeleteMapping("/{petId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(@RequestHeader("X-Demo-Profile") @Pattern(regexp = PROFILE) String profile,
                       @PathVariable Long petId) {
        pets.setInterest(profile, petId, false);
    }

    record Guest(@NotNull @Pattern(regexp = "guest-[0-9a-f]{32}") String guestId) {}

    @PostMapping("/claim")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void claim(@RequestHeader("X-Demo-Profile") @Pattern(regexp = PROFILE) String profile,
                      @Valid @RequestBody Guest guest) {
        if (!profile.startsWith("vol-")) throw new IllegalArgumentException("Войдите в демо-кабинет");
        pets.claimInterests(guest.guestId(), profile);
    }
}
