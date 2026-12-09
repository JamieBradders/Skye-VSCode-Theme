package com.example.skye;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/** A person with a name and optional email. */
public record Person(String name, Optional<String> email) {}

interface Greeter {
    String greet(String greeting);
}

@FunctionalInterface
interface Handler<T> {
    void handle(T event) throws Exception;
}

public class Main implements Greeter {
    private static final int MAX = 100;
    private final String name;

    public Main(String name) {
        this.name = name;
    }

    @Override
    public String greet(String greeting) {
        return greeting + ", " + this.name + "!";
    }

    public static void main(String[] args) {
        List<Person> people = List.of(new Person("Skye", Optional.empty()));
        String names = people.stream()
            .map(Person::name)
            .filter(n -> n.length() > 2)
            .collect(Collectors.joining(", "));

        // Print the result
        System.out.println(names + " " + MAX + " " + 3.14f + " " + true + " " + null);

        try {
            new Main("Skye").greet("Hello");
        } catch (RuntimeException e) {
            throw new IllegalStateException("Failed", e);
        }
    }
}
