# Limity – okno z limitami wykorzystania Claude

Małe okno (panel) obok rozmowy w aplikacji Claude, które pokazuje na bieżąco:

- **Okno 5 h** i **Tydzień (7 dni)** – ile procent limitu jest zużyte (pasek: zielony < 70%, żółty ≥ 70%, czerwony ≥ 90%) i za ile limit się odnowi,
- **Kontekst rozmowy** – jak bardzo zapełniona jest pamięć bieżącej rozmowy,
- **Szacowany koszt sesji** (tylko szacunek, nie rachunek).

Okno otwiera się samo na starcie sesji; ponownie otworzysz je komendą `/limity`.
Limity 5 h / 7 dni są widoczne tylko na planie subskrypcyjnym (Pro/Max), po pierwszej odpowiedzi Claude'a.

## Instalacja

W sesji Claude Code w terminalu:

```
/plugin install usage-limits --marketplace igorpoxto12-spec/claude-usage-limits
```

Potwierdź dodanie marketplace (`y`), potem wybierz zakres „user” (Enter).

Z powłoki:

```bash
claude plugin install usage-limits --marketplace igorpoxto12-spec/claude-usage-limits
```

W aplikacji desktop, gdzie `/plugin` nie działa: kliknij **+** obok pola wiadomości, potem **Plugins**, **Add marketplace** z `igorpoxto12-spec/claude-usage-limits`, potem **Add plugin**.
