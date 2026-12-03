package com.vistraa.ecommerce.controller;

import com.vistraa.ecommerce.model.SavedDesign;
import com.vistraa.ecommerce.repository.SavedDesignRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/designs")
@CrossOrigin(origins = "*")
public class SavedDesignController {

    private final SavedDesignRepository repository;

    public SavedDesignController(SavedDesignRepository repository) {
        this.repository = repository;
    }

    @PostMapping
    public ResponseEntity<SavedDesign> saveDesign(@RequestBody SavedDesign design) {
        return ResponseEntity.ok(repository.save(design));
    }

    @GetMapping("/user/{email}")
    public ResponseEntity<List<SavedDesign>> getUserDesigns(@PathVariable String email) {
        return ResponseEntity.ok(repository.findByUserEmailOrderByCreatedAtDesc(email));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDesign(@PathVariable Long id) {
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
