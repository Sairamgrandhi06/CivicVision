package com.civicvision.complaint.dto;

import com.civicvision.complaint.entity.CategoryEnum;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public class CreateComplaintRequest {
    @NotNull(message = "Please select a complaint category.")
    private CategoryEnum category;

    @NotNull(message = "Latitude is required")
    @Min(value = -90, message = "Invalid latitude (-90 to 90)")
    @Max(value = 90, message = "Invalid latitude (-90 to 90)")
    private Double latitude;

    @NotNull(message = "Longitude is required")
    @Min(value = -180, message = "Invalid longitude (-180 to 180)")
    @Max(value = 180, message = "Invalid longitude (-180 to 180)")
    private Double longitude;

    private String title;
    private String description;
    private String street;
    private String area;
    private String city;
    private String state;
    private String pincode;
    private Integer estimatedResolutionDays;
    private String addressText;
    private String imageUrl;
    private java.util.List<String> imageUrlList;

    public CreateComplaintRequest() {}

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getStreet() { return street; }
    public void setStreet(String street) { this.street = street; }

    public String getArea() { return area; }
    public void setArea(String area) { this.area = area; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getState() { return state; }
    public void setState(String state) { this.state = state; }

    public String getPincode() { return pincode; }
    public void setPincode(String pincode) { this.pincode = pincode; }

    public Integer getEstimatedResolutionDays() { return estimatedResolutionDays; }
    public void setEstimatedResolutionDays(Integer estimatedResolutionDays) { this.estimatedResolutionDays = estimatedResolutionDays; }

    public CategoryEnum getCategory() { return category; }
    public void setCategory(CategoryEnum category) { this.category = category; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public String getAddressText() { return addressText; }
    public void setAddressText(String addressText) { this.addressText = addressText; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public java.util.List<String> getImageUrlList() { return imageUrlList; }
    public void setImageUrlList(java.util.List<String> imageUrlList) { this.imageUrlList = imageUrlList; }
}
