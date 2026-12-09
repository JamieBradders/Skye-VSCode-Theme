use std::collections::HashMap;
use std::fmt;

const MAX: usize = 100;

#[derive(Debug, Clone, PartialEq)]
struct Person {
    name: String,
    email: Option<String>,
}

enum Message {
    Quit,
    Move { x: i32, y: i32 },
    Write(String),
}

trait Greet {
    fn greet(&self, greeting: &str) -> String;
}

impl Greet for Person {
    fn greet(&self, greeting: &str) -> String {
        format!("{greeting}, {}!", self.name)
    }
}

impl fmt::Display for Person {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}", self.name)
    }
}

fn longest<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() > b.len() { a } else { b }
}

fn main() {
    // Count words
    let text = "hello world hello skye";
    let mut counts: HashMap<&str, u32> = HashMap::new();
    for word in text.split_whitespace() {
        *counts.entry(word).or_insert(0) += 1;
    }

    let person = Person { name: String::from("Skye"), email: None };
    match person.email {
        Some(ref e) if e.contains('@') => println!("{e}"),
        Some(_) => println!("invalid"),
        None => println!("{}", person.greet("Hello")),
    }
    println!("{:?} {} {}", counts, MAX, 3.14_f64);
}
