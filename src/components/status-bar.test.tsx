import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StatusBar } from "./status-bar";

describe("StatusBar", () => {
  it("mostra o estado da conexão e a quantidade de embarcações", () => {
    render(<StatusBar sourceLabel="Simulador" status="open" vesselCount={312} lastFlushAt={null} />);

    expect(screen.getByRole("status")).toHaveTextContent("Ao vivo");
    expect(screen.getByText("312")).toBeInTheDocument();
    expect(screen.getByText(/Simulador/)).toBeInTheDocument();
  });

  it("avisa quando a conexão falha", () => {
    render(<StatusBar sourceLabel="AIS" status="error" vesselCount={0} lastFlushAt={null} />);

    expect(screen.getByRole("status")).toHaveTextContent("Erro de conexão");
  });
});
