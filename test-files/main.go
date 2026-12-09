package main

import (
	"encoding/json"
	"fmt"
	"net/http"
)

const Version = "0.1.0"

type Person struct {
	Name  string   `json:"name"`
	Email *string  `json:"email,omitempty"`
	Tags  []string `json:"tags"`
}

type Greeter interface {
	Greet(greeting string) string
}

func (p Person) Greet(greeting string) string {
	return fmt.Sprintf("%s, %s!", greeting, p.Name)
}

func handler(w http.ResponseWriter, r *http.Request) {
	people := []Person{{Name: "Skye", Tags: []string{"dog", "border-collie"}}}
	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(people); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
	}
}

func main() {
	ch := make(chan int, 3)
	go func() {
		defer close(ch)
		for i := 0; i < 3; i++ {
			ch <- i * 2
		}
	}()
	for n := range ch {
		fmt.Println(n, 3.14, 'x', true, nil)
	}
	http.HandleFunc("/", handler)
	_ = http.ListenAndServe(":8080", nil)
}
