package com.vistraa.ecommerce.repository;

import com.vistraa.ecommerce.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {
    Optional<Order> findByTransactionOrderId(String transactionOrderId);
    List<Order> findByUserEmailOrderByCreatedAtDesc(String email);
}
