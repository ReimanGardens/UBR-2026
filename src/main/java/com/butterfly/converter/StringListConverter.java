package com.butterfly.converter;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

// converts ArrayList<String> to a comma-separated string for DB storage
@Converter
public class StringListConverter implements AttributeConverter<ArrayList<String>, String> {

    private static final String DELIMITER = ",";

    @Override
    public String convertToDatabaseColumn(ArrayList<String> list) {
        if (list == null || list.isEmpty()) {
            return "";
        }
        return String.join(DELIMITER, list);
    }

    @Override
    public ArrayList<String> convertToEntityAttribute(String value) {
        if (value == null || value.isBlank()) {
            return new ArrayList<>();
        }
        return new ArrayList<>(Arrays.asList(value.split(DELIMITER)));
    }
}