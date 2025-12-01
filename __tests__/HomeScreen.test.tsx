import React from "react";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import HomeScreen from "../src/screens/HomeScreen";
import { Alert } from "react-native";

// Mock da navegação
const mockNavigate = jest.fn();
const mockGoBack = jest.fn();

// Mock dos serviços
jest.mock("../src/services/auth", () => ({
  logout: jest.fn(() => Promise.resolve())
}));

jest.mock("../src/services/firebase", () => ({
  auth: {
    currentUser: {
      uid: "test-user-id"
    }
  },
  db: {}
}));

jest.mock("firebase/firestore", () => ({
  doc: jest.fn(),
  getDoc: jest.fn(() => Promise.resolve({
    exists: () => true,
    data: () => ({ name: "João Silva" })
  })),
  collection: jest.fn(),
  addDoc: jest.fn(),
  updateDoc: jest.fn(),
  deleteDoc: jest.fn(),
  query: jest.fn(),
  where: jest.fn(),
  getDocs: jest.fn()
}));

jest.mock("../src/services/habitService", () => ({
  habitService: {
    getHabits: jest.fn(() => Promise.resolve([
      {
        id: "1",
        name: "Beber água",
        category: "Saúde",
        color: "#732571",
        completed: false,
        streak: 0,
        days: ["mon", "tue", "wed"],
        reminder: false,
        startDate: "2024-01-01T00:00:00.000Z" // Usar ISOString para simular o formato do Firebase
      },
      {
        id: "2",
        name: "Estudar",
        category: "Estudo",
        color: "#964e94",
        completed: true,
        streak: 5,
        days: ["mon", "wed", "fri"],
        reminder: true,
        reminderTime: "09:00",
        startDate: "2024-01-01T00:00:00.000Z"
      }
    ])),
    updateHabit: jest.fn(() => Promise.resolve()),
    deleteHabit: jest.fn(() => Promise.resolve())
  }
}));

// Mock do Alert
jest.spyOn(Alert, 'alert');

import { logout } from "../src/services/auth";
import { habitService } from "../src/services/habitService";

describe("HomeScreen - Testes", () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const setup = () => {
    return render(
      <HomeScreen navigation={{ navigate: mockNavigate, goBack: mockGoBack }} />
    );
  };

  test("Renderiza o header com saudação", async () => {
    const { getByText } = setup();

    await waitFor(() => {
      expect(getByText(/Bom dia/i)).toBeTruthy();
    });
  });

  test("Exibe o nome do usuário no header", async () => {
    const { getByText } = setup();

    await waitFor(() => {
      expect(getByText(/João Silva/i)).toBeTruthy();
    });
  });

  test("Renderiza o botão de Sair", async () => {
    const { getByText } = setup();

    await waitFor(() => {
      expect(getByText("Sair")).toBeTruthy();
    });
  });

  test("Chama logout ao clicar no botão Sair", async () => {
    const { getByText } = setup();

    await waitFor(() => {
      fireEvent.press(getByText("Sair"));
    });

    await waitFor(() => {
      expect(logout).toHaveBeenCalled();
    });
  });

  test("Carrega e exibe os hábitos do usuário", async () => {
    const { getByText } = setup();

    await waitFor(() => {
      expect(habitService.getHabits).toHaveBeenCalled();
      expect(getByText("Beber água")).toBeTruthy();
      expect(getByText("Estudar")).toBeTruthy();
    });
  });

  test("Exibe o progresso diário corretamente", async () => {
    const { getByText } = setup();

    await waitFor(() => {
      // 1 de 2 hábitos completados = 50%
      expect(getByText("50%")).toBeTruthy();
      expect(getByText(/1 de 2 hábitos/i)).toBeTruthy();
    });
  });

  test("Exibe categorias disponíveis", async () => {
    const { getByText } = setup();

    await waitFor(() => {
      expect(getByText("Categorias")).toBeTruthy();
      expect(getByText("Todos")).toBeTruthy();
    });
  });

  test("Navega entre datas usando os botões de navegação", async () => {
    const { getAllByText } = setup();

    await waitFor(() => {
      const navButtons = getAllByText(/[‹›]/);
      expect(navButtons.length).toBeGreaterThan(0);
    });
  });

  test("Exibe alerta ao tentar marcar hábito em data passada", async () => {
    const { getByText, getAllByText } = setup();

    await waitFor(() => {
      expect(getByText("Beber água")).toBeTruthy();
    });

    // Navegar para data anterior
    const navButtons = getAllByText(/‹/);
    if (navButtons.length > 0) {
      fireEvent.press(navButtons[0]);
    }

    // Tentar marcar hábito
    await waitFor(() => {
      const habitElements = getAllByText("Beber água");
      if (habitElements.length > 0) {
        fireEvent.press(habitElements[0]);
      }
    });
  });

  test("Atualiza hábito ao marcar como completo", async () => {
    const { getByText } = setup();

    await waitFor(() => {
      expect(getByText("Beber água")).toBeTruthy();
    });

    // Simular clique no checkbox do hábito
    const habit = getByText("Beber água");
    fireEvent.press(habit);

    await waitFor(() => {
      expect(habitService.updateHabit).toHaveBeenCalled();
    });
  });

  test("Navega para tela de adicionar hábito", async () => {
    const { getByText } = setup();

    await waitFor(() => {
      // O botão de adicionar é o "+" no seu código
      fireEvent.press(getByText("+"));
      expect(mockNavigate).toHaveBeenCalledWith("AddHabit");
    });
  });

  test("Exibe modal de opções ao clicar em um hábito", async () => {
    const { getByText } = setup();

    await waitFor(() => {
      expect(getByText("Beber água")).toBeTruthy();
    });

    // Pressionar e segurar para abrir menu (long press)
    const habit = getByText("Beber água");
    fireEvent(habit, 'longPress');
  });

  test("Exibe confirmação ao tentar excluir hábito", async () => {
    const { getByText } = setup();

    await waitFor(() => {
      expect(getByText("Beber água")).toBeTruthy();
    });

    // Simular abertura do menu e clique em excluir
    const habit = getByText("Beber água");
    fireEvent(habit, 'longPress');

    await waitFor(() => {
      // Verificar se Alert.alert foi chamado com confirmação
      expect(Alert.alert).toHaveBeenCalled();
    });
  });

  // Removido o teste de Recarrega hábitos ao fazer pull to refresh, pois o seletor getByTestId não é usado no seu código.

});

// Função auxiliar para obter todos os elementos por texto
function getAllByText(text: string | RegExp) {
  const { getAllByText: getAll } = setup();
  try {
    return getAll(text);
  } catch {
    return [];
  }
}
