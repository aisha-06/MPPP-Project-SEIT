import psycopg2
def get_connection():
    return psycopg2.connect(
        host="localhost",
        database="co_po_matrix",
        user="postgres",
        password="abdulkarim",
        port="5050"
    )