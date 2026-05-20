package com.redevo.autominutes.model;

import java.time.LocalDateTime;

public abstract class BaseActionType {
    public BaseActionType(){}
    //getters
    public abstract Long getId();
    public abstract String getName();
    public abstract String getPrompt();
    public abstract LocalDateTime getCreatedAt();
}
