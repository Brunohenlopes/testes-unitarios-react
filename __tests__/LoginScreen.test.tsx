import React from "react";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import LoginScreen from "../src/screens/LoginScreen";

// Mock da navegação
const mockNavigate = jest.fn();

jest.mock("../src/services/auth", () => ({
  signIn: jest.fn(() => Promise.resolve())
}));

import { signIn } from "../src/services/auth";

describe("LoginScreen - Testes", () => {

  const setup = () => {
    return render(
      <LoginScreen navigation={{ navigate: mockNavigate }} />
    );
  };

  test("Renderiza os inputs e botões corretamente", () => {
    const { getByPlaceholderText, getByText } = setup();

    // Verifica se os componentes existem usando placeholder e texto
    expect(getByPlaceholderText("Email")).toBeTruthy();
    expect(getByPlaceholderText("Senha")).toBeTruthy();
    expect(getByText("Entrar")).toBeTruthy();
    expect(getByText("Criar conta")).toBeTruthy();
    expect(getByText("Esqueci minha senha")).toBeTruthy();
  });

  test("Permite digitar email e senha", () => {
    const { getByPlaceholderText } = setup();

    const emailInput = getByPlaceholderText("Email");
    const passwordInput = getByPlaceholderText("Senha");

    fireEvent.changeText(emailInput, "teste@teste.com");
    fireEvent.changeText(passwordInput, "123456");

    expect(emailInput.props.value).toBe("teste@teste.com");
    expect(passwordInput.props.value).toBe("123456");
  });

  test("Chama signIn ao clicar no botão de login", async () => {
    const { getByPlaceholderText, getByText } = setup();

    fireEvent.changeText(getByPlaceholderText("Email"), "teste@teste.com");
    fireEvent.changeText(getByPlaceholderText("Senha"), "123456");

    fireEvent.press(getByText("Entrar"));

    await waitFor(() => {
      expect(signIn).toHaveBeenCalledWith("teste@teste.com", "123456");
    });
  });

  test("Navega para tela de cadastro ao clicar em Criar conta", () => {
    const { getByText } = setup();

    fireEvent.press(getByText("Criar conta"));

    expect(mockNavigate).toHaveBeenCalledWith("Register");
  });

  test("Navega para tela de reset ao clicar em Esqueci minha senha", () => {
    const { getByText } = setup();

    fireEvent.press(getByText("Esqueci minha senha"));

    expect(mockNavigate).toHaveBeenCalledWith("ResetPassword");
  });

});
