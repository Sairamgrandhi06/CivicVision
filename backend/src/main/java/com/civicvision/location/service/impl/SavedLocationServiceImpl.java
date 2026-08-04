package com.civicvision.location.service.impl;

import com.civicvision.auth.entity.User;
import com.civicvision.auth.repository.UserRepository;
import com.civicvision.common.exception.ResourceNotFoundException;
import com.civicvision.location.dto.SavedLocationRequest;
import com.civicvision.location.dto.SavedLocationResponse;
import com.civicvision.location.entity.SavedLocation;
import com.civicvision.location.repository.SavedLocationRepository;
import com.civicvision.location.service.SavedLocationService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@SuppressWarnings("null")
public class SavedLocationServiceImpl implements SavedLocationService {

    private final SavedLocationRepository savedLocationRepository;
    private final UserRepository userRepository;

    public SavedLocationServiceImpl(SavedLocationRepository savedLocationRepository, UserRepository userRepository) {
        this.savedLocationRepository = savedLocationRepository;
        this.userRepository = userRepository;
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmailAndIsDeletedFalse(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
    }

    private SavedLocationResponse mapToResponse(SavedLocation entity) {
        SavedLocationResponse res = new SavedLocationResponse();
        res.setId(entity.getId());
        res.setUserId(entity.getUserId());
        res.setName(entity.getName());
        res.setFullAddress(entity.getFullAddress());
        res.setStreet(entity.getStreet());
        res.setArea(entity.getArea());
        res.setCity(entity.getCity());
        res.setState(entity.getState());
        res.setPincode(entity.getPincode());
        res.setLatitude(entity.getLatitude());
        res.setLongitude(entity.getLongitude());
        res.setCreatedAt(entity.getCreatedAt());
        return res;
    }

    @Override
    @Transactional(readOnly = true)
    public List<SavedLocationResponse> getSavedLocations(String userEmail) {
        User user = getUserByEmail(userEmail);
        List<SavedLocation> locations = savedLocationRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        return locations.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public SavedLocationResponse createSavedLocation(SavedLocationRequest request, String userEmail) {
        User user = getUserByEmail(userEmail);
        SavedLocation entity = new SavedLocation(
                user.getId(),
                request.getName(),
                request.getFullAddress(),
                request.getStreet(),
                request.getArea(),
                request.getCity(),
                request.getState(),
                request.getPincode(),
                request.getLatitude(),
                request.getLongitude()
        );
        SavedLocation saved = savedLocationRepository.save(entity);
        return mapToResponse(saved);
    }

    @Override
    @Transactional
    public SavedLocationResponse updateSavedLocation(UUID id, SavedLocationRequest request, String userEmail) {
        User user = getUserByEmail(userEmail);
        SavedLocation entity = savedLocationRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Saved location not found with id: " + id));

        if (request.getName() != null) entity.setName(request.getName());
        if (request.getFullAddress() != null) entity.setFullAddress(request.getFullAddress());
        if (request.getStreet() != null) entity.setStreet(request.getStreet());
        if (request.getArea() != null) entity.setArea(request.getArea());
        if (request.getCity() != null) entity.setCity(request.getCity());
        if (request.getState() != null) entity.setState(request.getState());
        if (request.getPincode() != null) entity.setPincode(request.getPincode());
        if (request.getLatitude() != null) entity.setLatitude(request.getLatitude());
        if (request.getLongitude() != null) entity.setLongitude(request.getLongitude());

        SavedLocation updated = savedLocationRepository.save(entity);
        return mapToResponse(updated);
    }

    @Override
    @Transactional
    public void deleteSavedLocation(UUID id, String userEmail) {
        User user = getUserByEmail(userEmail);
        SavedLocation entity = savedLocationRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Saved location not found with id: " + id));
        savedLocationRepository.delete(entity);
    }
}
