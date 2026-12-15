import unittest
from alinear import align

class TimingTest(unittest.TestCase):
    def test_exact_words_and_pauses(self):
        s=[{'text':'Hola','offsets':{'from':100,'to':400}},{'text':'mundo.','offsets':{'from':600,'to':1100}}]
        r=align('Hola mundo.',s,1.2)
        self.assertEqual(r['words'],[{'word':'Hola','start':.1,'end':.4},{'word':'mundo.','start':.6,'end':1.1}])
    def test_brand_spelling_keeps_detected_times(self):
        s=[{'text':'Comand','offsets':{'from':0,'to':400}},{'text':'Pos','offsets':{'from':400,'to':700}}]
        self.assertEqual(align('ComandPOS',s,1)['words'],[{'word':'ComandPOS','start':0,'end':.7}])
    def test_unrelated_audio_is_rejected(self):
        with self.assertRaises(ValueError):align('Venta bruta',[{'text':'xyz','offsets':{'from':0,'to':700}}],1)
    def test_missing_negation_is_rejected(self):
        with self.assertRaisesRegex(ValueError, 'negación'):
            align('No ofrecemos una demo gratis', [{'text':'Ofrecemos una demo gratis','offsets':{'from':0,'to':2500}}],3)
    def test_inserted_negation_is_rejected(self):
        with self.assertRaisesRegex(ValueError, 'negación'):
            align('Ofrecemos una demo', [{'text':'No ofrecemos una demo','offsets':{'from':0,'to':2500}}],3)
    def test_changed_price_is_rejected(self):
        with self.assertRaisesRegex(ValueError, 'cantidades'):
            align('El total es 150 pesos', [{'text':'El total es 1500 pesos','offsets':{'from':0,'to':2500}}],3)

    def test_small_table_identifier_word_and_digit_are_equivalent(self):
        result=align('En la mesa siete, sin cebolla.', [{'text':'En la mesa 7, sin cebolla.','offsets':{'from':0,'to':2500}}],3)
        self.assertTrue(result['critical_words_checked'])
        self.assertFalse(result['human_review'])

    def test_changed_identifier_still_blocks(self):
        for observed in ['En la mesa 17, sin cebolla.', 'En la mesa ocho, sin cebolla.']:
            with self.subTest(observed=observed), self.assertRaisesRegex(ValueError, 'cantidades'):
                align('En la mesa siete, sin cebolla.', [{'text':observed,'offsets':{'from':0,'to':2500}}],3)

    def test_amount_words_are_not_silently_interpreted(self):
        with self.assertRaisesRegex(ValueError, 'cantidades'):
            align('Cuesta siete pesos.', [{'text':'Cuesta 7 pesos.','offsets':{'from':0,'to':2500}}],3)

    def test_exact_brand_transcription_alias_retains_critical_checks(self):
        r=align('Consulta ComandPOS sin demora.', [{'text':'Consulta Command-Pos sin demora.','offsets':{'from':0,'to':2500}}],3)
        self.assertTrue(r['critical_words_checked'])
        self.assertFalse(r['human_review'])
        with self.assertRaisesRegex(ValueError, 'negación'):
            align('Consulta ComandPOS sin demora.', [{'text':'Consulta Command-Pos con demora.','offsets':{'from':0,'to':2500}}],3)

    def test_other_brand_pronunciations_still_require_review(self):
        for name in ['Command Pass', 'Comandos', 'Command Postal']:
            with self.subTest(name=name), self.assertRaisesRegex(ValueError, 'marca'):
                align('Consulta ComandPOS.', [{'text':'Consulta '+name+'.','offsets':{'from':0,'to':2500}}],3)

class GcodeAliasTest(unittest.TestCase):
    def test_spanish_letter_name_keeps_checks_and_timings(self):
        r=align('En GCODE, sin copiar.', [{'text':'En GeCode, sin copiar.','offsets':{'from':0,'to':2500}}],3)
        self.assertTrue(r['critical_words_checked'])
        self.assertFalse(r['human_review'])
        self.assertEqual([w['word'] for w in r['words']],['En','GCODE,','sin','copiar.'])
    def test_alias_does_not_hide_missing_negation_or_another_brand(self):
        for heard in ['En GeCode, con copiar.', 'En Decode, sin copiar.']:
            with self.subTest(heard=heard), self.assertRaises(ValueError):
                align('En GCODE, sin copiar.', [{'text':heard,'offsets':{'from':0,'to':2500}}],3)

class TutorialQuantitiesTest(unittest.TestCase):
    def test_actual_tutorial_word_digit_transcription(self):
        text='Selecciona las bebidas y ajusta la cantidad. Aquí movemos dos, no las cuatro.'
        heard='Sevecciona las bebidas y ajuta la cantidad. Aquí movemos 2, no las 4.'
        r=align(text,[{'text':heard,'offsets':{'from':90,'to':5490}}],5.5)
        self.assertTrue(r['critical_words_checked'])
        self.assertFalse(r['human_review'])
        for changed in [heard.replace('2,','3,'),heard.replace('no las','las')]:
            with self.assertRaises(ValueError):align(text,[{'text':changed,'offsets':{'from':90,'to':5490}}],5.5)
    def test_noun_count_equivalence_and_compound_guard(self):
        self.assertTrue(align('Separa dos bebidas.',[{'text':'Separa 2 bebidas.','offsets':{'from':0,'to':1800}}],2)['critical_words_checked'])
        for original,heard in [('Movemos dos mil pesos.','Movemos 2 mil pesos.'),('Movemos dos pesos.','Movemos 2 pesos.')]:
            with self.assertRaises(ValueError):align(original,[{'text':heard,'offsets':{'from':0,'to':1800}}],2)

if __name__=='__main__':unittest.main()
