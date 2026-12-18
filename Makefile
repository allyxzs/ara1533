.PHONY: build test demo grafico serve assets check clean
build:
	./bin/ara1533 --version
test:
	node --test tests/*.test.ts
demo:
	./bin/ara1533 demo
grafico:
	./bin/ara1533 grafico assets/grafico.svg
serve:
	./bin/ara1533 serve
assets:
	python3 tools/make_assets.py
check: test
	./bin/ara1533 grafico /tmp/ara1533-grafico-check.svg
	diff assets/grafico.svg /tmp/ara1533-grafico-check.svg
	./bin/ara1533 demo > /dev/null
	./bin/ara1533 log exemplo/obra.json > /dev/null
clean:
	rm -rf node_modules dist __pycache__ tools/__pycache__
