package com.vistraa.ecommerce.repository;

import com.vistraa.ecommerce.model.SavedDesign;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SavedDesignRepository extends JpaRepository<SavedDesign, Long> {
    List<SavedDesign> findByUserEmailOrderByCreatedAtDesc(String userEmail);
}
