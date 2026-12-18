.PHONY: build test demo grafico serve assets check clean
build:
	./bin/ara1649 --version
test:
	node --test tests/*.test.ts
demo:
	./bin/ara1649 demo
grafico:
	./bin/ara1649 grafico assets/grafico.svg
serve:
	./bin/ara1649 serve
assets:
	python3 tools/make_assets.py
check: test
	./bin/ara1649 grafico /tmp/ara1649-grafico-check.svg
	diff assets/grafico.svg /tmp/ara1649-grafico-check.svg
	./bin/ara1649 demo > /dev/null
	./bin/ara1649 analyze exemplo/braco.json > /dev/null
clean:
	rm -rf node_modules dist __pycache__ tools/__pycache__
