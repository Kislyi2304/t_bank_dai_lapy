package com.example.shelter;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class PetSmokeTest {
    @Test
    void createAndGet(@Autowired MockMvc mvc) throws Exception {
        String created = mvc.perform(post("/api/pets")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Max","city":"Brest","age":3,"description":"A friendly terrier"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andReturn().getResponse().getContentAsString();

        Number id = JsonPath.read(created, "$.id");
        mvc.perform(get("/api/pets/{id}", id))
                .andExpect(status().isOk())
                .andExpect(content().json(created))
                .andExpect(jsonPath("$.name").value("Max"))
                .andExpect(jsonPath("$.description").value("A friendly terrier"));
    }
}
