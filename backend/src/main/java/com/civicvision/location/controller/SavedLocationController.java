package com.civicvision.location.controller;

import com.civicvision.common.dto.ApiResponse;
import com.civicvision.location.dto.SavedLocationRequest;
import com.civicvision.location.dto.SavedLocationResponse;
import com.civicvision.location.service.SavedLocationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/saved-locations")
@PreAuthorize("hasRole('CITIZEN') or hasRole('ADMIN')")
public class SavedLocationController {

    private final SavedLocationService savedLocationService;

    public SavedLocationController(SavedLocationService savedLocationService) {
        this.savedLocationService = savedLocationService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<SavedLocationResponse>>> getSavedLocations(Authentication authentication) {
        List<SavedLocationResponse> locations = savedLocationService.getSavedLocations(authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Saved locations retrieved successfully", locations));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<SavedLocationResponse>> createSavedLocation(
            @Valid @RequestBody SavedLocationRequest request,
            Authentication authentication
    ) {
        SavedLocationResponse response = savedLocationService.createSavedLocation(request, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Location saved successfully", response));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<SavedLocationResponse>> updateSavedLocation(
            @PathVariable UUID id,
            @Valid @RequestBody SavedLocationRequest request,
            Authentication authentication
    ) {
        SavedLocationResponse response = savedLocationService.updateSavedLocation(id, request, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Location updated successfully", response));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteSavedLocation(
            @PathVariable UUID id,
            Authentication authentication
    ) {
        savedLocationService.deleteSavedLocation(id, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Location deleted successfully"));
    }
}
