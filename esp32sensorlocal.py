import os
import time
import serial
import firebase_admin

from datetime import datetime
from firebase_admin import credentials, firestore


PORTA = "COM4"
BAUD_RATE = 115200

PASTA_ATUAL = os.path.dirname(os.path.abspath(__file__))
ARQUIVO_CREDENCIAL = os.path.join(PASTA_ATUAL, "chave.json")

COLECAO_QUEDAS = "quedas"

TEMPO_CONFIRMACAO_LUZ = 10

def conectar_firebase():
    if not os.path.isfile(ARQUIVO_CREDENCIAL):
        raise FileNotFoundError(
            f"Arquivo nao encontrado: {ARQUIVO_CREDENCIAL}"
        )

    if not firebase_admin._apps:
        credencial = credentials.Certificate(
            ARQUIVO_CREDENCIAL
        )
        firebase_admin.initialize_app(credencial)

    db = firestore.client()

    print("Firebase conectado com sucesso!")
    print(f"Colecao de destino: {COLECAO_QUEDAS}")

    return db

def registrar_queda(db):
    evento = {
        "titulo": "Possível queda detectada",
        "descricao": (
            "O acelerômetro MMA8452Q detectou "
            "uma possível queda."
        ),
        "tipo": "queda",
        "origem": "ESP32_USB",
        "status": "pendente",
        "resolvido": False,
        "criadoEm": firestore.SERVER_TIMESTAMP,
    }

    resultado = db.collection(COLECAO_QUEDAS).add(evento)

    print("\nQUEDA REGISTRADA NO FIRESTORE!")
    print(f"Documento: {resultado[1].id}")

def registrar_luz_baixa(db):
    evento = {
        "titulo": "Baixa luminosidade detectada",
        "descricao": (
            "O sensor LDR permaneceu indicando "
            "baixa luminosidade por pelo menos "
            f"{TEMPO_CONFIRMACAO_LUZ} segundos."
        ),
        "tipo": "luminosidade",
        "origem": "ESP32_USB",
        "status": "pendente",
        "resolvido": False,
        "criadoEm": firestore.SERVER_TIMESTAMP,
    }

    resultado = db.collection(COLECAO_QUEDAS).add(evento)

    print("\nALERTA DE LUZ BAIXA REGISTRADO!")
    print(f"Documento: {resultado[1].id}")

def monitorar_esp32(db):
    print(f"Conectando ao ESP32 pela porta {PORTA}...")

    with serial.Serial(
        port=PORTA,
        baudrate=BAUD_RATE,
        timeout=1
    ) as esp:

        time.sleep(2)
        esp.reset_input_buffer()

        print("ESP32 conectado!")
        print("Monitorando quedas e luminosidade...")
        print(
            f"Luz baixa precisa durar "
            f"{TEMPO_CONFIRMACAO_LUZ} segundos."
        )
        print("Pressione Ctrl+C para encerrar.\n")

        inicio_luz_baixa = None
        alerta_luz_enviado = False

        while True:
            linha = esp.readline().decode(
                "utf-8",
                errors="replace"
            ).strip()

            agora = time.monotonic()

            if linha:
                print(f"[ESP32] {linha}")

                if linha == "QUEDA_DETECTADA":
                    horario = datetime.now().strftime(
                        "%d/%m/%Y %H:%M:%S"
                    )

                    print(f"Queda recebida em {horario}")

                    try:
                        registrar_queda(db)
                    except Exception as erro:
                        print(f"Erro ao registrar queda: {erro}")

                elif linha == "LUMINOSIDADE_BAIXA":
                    if inicio_luz_baixa is None:
                        inicio_luz_baixa = agora
                        alerta_luz_enviado = False

                        print(
                            "Baixa luminosidade detectada. "
                            "Iniciando contagem de 10 segundos..."
                        )

                elif linha == "LUMINOSIDADE_NORMAL":
                    if inicio_luz_baixa is not None:
                        print(
                            "Luminosidade normal. "
                            "Contagem cancelada."
                        )

                    inicio_luz_baixa = None
                    alerta_luz_enviado = False

            if (
                inicio_luz_baixa is not None
                and not alerta_luz_enviado
                and agora - inicio_luz_baixa
                >= TEMPO_CONFIRMACAO_LUZ
            ):
                try:
                    registrar_luz_baixa(db)
                    alerta_luz_enviado = True
                except Exception as erro:
                    print(
                        "Erro ao registrar luminosidade: "
                        f"{erro}"
                    )

def main():
    print("=" * 45)
    print(" SENIORGUARD - MONITORAMENTO")
    print(" QUEDAS + LUMINOSIDADE")
    print("=" * 45)

    try:
        db = conectar_firebase()
        monitorar_esp32(db)

    except serial.SerialException as erro:
        print("\nErro ao conectar ao ESP32:")
        print(erro)
        print("Confira a porta COM4 e feche o Monitor Serial.")

    except KeyboardInterrupt:
        print("\nMonitoramento encerrado.")

    except Exception as erro:
        print("\nO programa foi encerrado por um erro:")
        print(erro)


if __name__ == "__main__":
    main()
