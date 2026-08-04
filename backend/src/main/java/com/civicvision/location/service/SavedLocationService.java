package com.civicvision.location.service;

import com.civicvision.location.dto.SavedLocationRequest;
import com.civicvision.location.dto.SavedLocationResponse;

import java.util.List;
import java.util.UUID;

public interface SavedLocationService {

    List<SavedLocationResponse> getSavedLocations(String userEmail);

    SavedLocationResponse createSavedLocation(SavedLocationRequest request, String userEmail);

    SavedLocationResponse updateSavedLocation(UUID id, SavedLocationRequest request, String userEmail);

    void deleteSavedLocation(UUID id, String userEmail);
}
