package com.civicvision.auth.repository;

import com.civicvision.auth.entity.User;
import com.civicvision.auth.entity.UserRoleEnum;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {
    Optional<User> findByEmailAndIsDeletedFalse(String email);
    boolean existsByEmailAndIsDeletedFalse(String email);
    long countByIsDeletedFalse();
    
    @Query("SELECT COUNT(u) FROM User u JOIN u.roles r WHERE r = :role AND u.isDeleted = false")
    long countByRole(UserRoleEnum role);

    Page<User> findByIsDeletedFalseOrderByCreatedAtDesc(Pageable pageable);
}
